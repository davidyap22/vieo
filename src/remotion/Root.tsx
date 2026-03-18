import {Composition} from 'remotion';
import {MyComposition, myCompSchema} from './Composition';
import {templateList} from './registry';
import './style.css';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="MyComp"
				component={MyComposition}
				durationInFrames={240}
				fps={30}
				width={1280}
				height={720}
				schema={myCompSchema}
				defaultProps={{
					titleText: 'Welcome to Remotion with Tailwind CSS',
					titleColor: '#000000',
					logoColor: '#00bfff',
				}}
			/>
			{templateList.map((t) => (
				<Composition
					key={t.id}
					id={t.id}
					component={t.component}
					durationInFrames={t.defaultDuration}
					fps={t.fps}
					width={t.ratio.width}
					height={t.ratio.height}
					schema={t.schema}
					defaultProps={t.defaultProps}
				/>
			))}
		</>
	);
};
